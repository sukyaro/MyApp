using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace MyApp.Api.Models;

[Index(nameof(UserId), nameof(UpdatedAtUtc))]
public class DiaryEntry
{
    public Guid Id {get; set;}
    public Guid UserId {get; set;}
    public string Title {get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public string? Mood {get; set;}
    public bool IsDraft { get; set; } = true;
    public DateTime CreatedAtUtc { get; set; }
    public DateTime UpdatedAtUtc { get; set;}
}