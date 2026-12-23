using System.ComponentModel.DataAnnotations;

namespace MyApp.Api.DTOs.Diary;

public class UpdateDiaryEntryDTO
{
    [Required]
    [MaxLength(200)] 
    public string Title { get; set; } = string.Empty;
    public string Content { get; set;} = string.Empty;
    public string? Mood { get; set; }
    public bool IsDraft { get; set; }
}