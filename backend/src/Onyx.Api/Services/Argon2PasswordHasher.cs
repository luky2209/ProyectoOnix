using Konscious.Security.Cryptography;
using System.Security.Cryptography;
using System.Text;

namespace Onyx.Api.Services;

public sealed class Argon2PasswordHasher : IPasswordHasher
{
    private const int SaltLength = 16;
    private const int HashLength = 32;
    private const int Iterations = 4;
    private const int MemorySize = 1024 * 64;
    private const int Parallelism = 1;

    public string Hash(string password)
    {
        if (string.IsNullOrWhiteSpace(password))
        {
            throw new ArgumentException("La contrasena no puede estar vacia.", nameof(password));
        }

        var salt = RandomNumberGenerator.GetBytes(SaltLength);
        var passwordBytes = Encoding.UTF8.GetBytes(password);

        using var argon2 = new Argon2id(passwordBytes)
        {
            Salt = salt,
            DegreeOfParallelism = Parallelism,
            Iterations = Iterations,
            MemorySize = MemorySize
        };

        var hashBytes = argon2.GetBytes(HashLength);

        return "$argon2id$v=19$m=" + MemorySize + ",t=" + Iterations + ",p=" + Parallelism + "$"
            + ToBase64NoPadding(salt) + "$" + ToBase64NoPadding(hashBytes);
    }

    public bool Verify(string hash, string password)
    {
        if (string.IsNullOrWhiteSpace(hash) || string.IsNullOrWhiteSpace(password))
        {
            return false;
        }

        // Hash nuevo, formato PHC autodescriptivo.
        if (hash.StartsWith("$argon2id$", StringComparison.Ordinal))
        {
            return VerifyPhc(hash, password);
        }

        // Hash legado del commit inicial: Base64(salt 16 + hash 32), paralelismo variable.
        return VerifyLegacy(hash, password);
    }

    public bool IsLegacyHash(string hash) =>
        !hash.StartsWith("$argon2id$", StringComparison.Ordinal);

    private static bool VerifyPhc(string hash, string password)
    {
        var parts = hash.Split('$', StringSplitOptions.RemoveEmptyEntries);
        // parts: argon2id, v=19, params, salt, hash
        if (parts.Length != 5 || parts[0] != "argon2id" || parts[1] != "v=19")
        {
            return false;
        }

        int memory = MemorySize, iterations = Iterations, parallelism = Parallelism;
        foreach (var param in parts[2].Split(',', StringSplitOptions.RemoveEmptyEntries))
        {
            var kv = param.Split('=', 2, StringSplitOptions.RemoveEmptyEntries);
            if (kv.Length != 2) return false;
            if (kv[0] == "m" && !int.TryParse(kv[1], out memory)) return false;
            if (kv[0] == "t" && !int.TryParse(kv[1], out iterations)) return false;
            if (kv[0] == "p" && !int.TryParse(kv[1], out parallelism)) return false;
        }

        byte[] salt;
        byte[] expected;
        try
        {
            salt = FromBase64NoPadding(parts[3]);
            expected = FromBase64NoPadding(parts[4]);
        }
        catch
        {
            return false;
        }
        if (salt.Length != SaltLength || expected.Length != HashLength)
        {
            return false;
        }

        var passwordBytes = Encoding.UTF8.GetBytes(password);
        using var argon2 = new Argon2id(passwordBytes)
        {
            Salt = salt,
            DegreeOfParallelism = parallelism,
            Iterations = iterations,
            MemorySize = memory
        };

        var computed = argon2.GetBytes(HashLength);
        return CryptographicOperations.FixedTimeEquals(computed, expected);
    }

    private static bool VerifyLegacy(string hash, string password)
    {
        byte[] decoded;
        try
        {
            decoded = Convert.FromBase64String(hash);
        }
        catch
        {
            return false;
        }
        if (decoded.Length != SaltLength + HashLength)
        {
            return false;
        }

        var salt = new byte[SaltLength];
        var expected = new byte[HashLength];
        Buffer.BlockCopy(decoded, 0, salt, 0, SaltLength);
        Buffer.BlockCopy(decoded, SaltLength, expected, 0, HashLength);

        var passwordBytes = Encoding.UTF8.GetBytes(password);
        using var argon2 = new Argon2id(passwordBytes)
        {
            Salt = salt,
            DegreeOfParallelism = Environment.ProcessorCount,
            Iterations = Iterations,
            MemorySize = MemorySize
        };

        var computed = argon2.GetBytes(HashLength);
        return CryptographicOperations.FixedTimeEquals(computed, expected);
    }

    private static string ToBase64NoPadding(byte[] bytes) =>
        Convert.ToBase64String(bytes).TrimEnd('=');

    private static byte[] FromBase64NoPadding(string value)
    {
        var padding = (4 - (value.Length % 4)) % 4;
        return Convert.FromBase64String(value + new string('=', padding));
    }
}
