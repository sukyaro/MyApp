namespace MyApp.Api.DTOs.Diary;

public class DiaryEntryDTO
{
    public Guid Id { get; set;}
    public string Title { get; set; } = string.Empty;
    public string Content { get;set; } = string.Empty;
    public string? Mood { get; set;}
    public bool IsDraft { get; set; }
    public DateTime CreatedAtUtc { get; set;}
    public DateTime UpdatedAtUtc { get; set; }
}