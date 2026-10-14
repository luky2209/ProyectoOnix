using System.ComponentModel.DataAnnotations;

namespace Onyx.Api.Options;

public class AuthOptions
{
    public const string SectionName = "Auth";

    [Required]
    public string FrontendOrigin { get; set; } = string.Empty;

    public int MaxFailedLoginAttempts { get; set; } = 5;

    public int LockoutMinutes { get; set; } = 15;

    public int EmailVerificationTokenExpirationMinutes { get; set; } = 60;

    public int PasswordResetTokenExpirationMinutes { get; set; } = 30;
    public int RefreshTokenExpirationDays { get; set; } = 7;
}