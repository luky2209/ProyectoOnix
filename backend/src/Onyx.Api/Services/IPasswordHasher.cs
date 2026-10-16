namespace Onyx.Api.Services;

public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string hash, string password);
    bool IsLegacyHash(string hash);
}
