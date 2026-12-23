namespace MyApp.Api.Models;

public class Profile
{
    public Guid Id { get; set; }

    public string? DisplayName { get; set; }

    public DateTime CreatedAtUtc { get; set; }

    public DateTime UpdatedAtUtc { get; set; }
}