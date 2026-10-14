using Konscious.Security.Cryptography;
using System.Security.Cryptography;
using System.Text;

namespace Onyx.Api.Services;

public sealed class Argon2PasswordHasher : IPasswordHasher
{
    public string Hash(string password)
    {
        if (string.IsNullOrWhiteSpace(password))
        {
            throw new ArgumentException("La contrasena no puede estar vacia.", nameof(password));
        }

        var salt = RandomNumberGenerator.GetBytes(16);
        var passwordBytes = Encoding.UTF8.GetBytes(password);

        using var argon2 = new Argon2id(passwordBytes)
        {
            Salt = salt,
            DegreeOfParallelism = Environment.ProcessorCount,
            Iterations = 4,
            MemorySize = 1024 * 64
        };

        var hashBytes = argon2.GetBytes(32);
        var result = new byte[salt.Length + hashBytes.Length];
        Buffer.BlockCopy(salt, 0, result, 0, salt.Length);
        Buffer.BlockCopy(hashBytes, 0, result, salt.Length, hashBytes.Length);

        return Convert.ToBase64String(result);
    }

    public bool Verify(string hash, string password)
    {
        if (string.IsNullOrWhiteSpace(hash) || string.IsNullOrWhiteSpace(password))
        {
            return false;
        }

        var decoded = Convert.FromBase64String(hash);
        var salt = new byte[16];
        var hashBytes = new byte[decoded.Length - 16];

        Buffer.BlockCopy(decoded, 0, salt, 0, 16);
        Buffer.BlockCopy(decoded, 16, hashBytes, 0, hashBytes.Length);

        var passwordBytes = Encoding.UTF8.GetBytes(password);

        using var argon2 = new Argon2id(passwordBytes)
        {
            Salt = salt,
            DegreeOfParallelism = Environment.ProcessorCount,
            Iterations = 4,
            MemorySize = 1024 * 64
        };

        var computed = argon2.GetBytes(32);
        return CryptographicOperations.FixedTimeEquals(computed, hashBytes);
    }
}