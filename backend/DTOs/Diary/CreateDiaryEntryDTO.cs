
using System.ComponentModel.DataAnnotations;

namespace MyApp.Api.DTOs.Diary;

public class CreateDiaryEntryDto
{
    [Required]
    [MaxLength(200)] 
    public string Title { get; set; } = string.Empty;
    public string Content { get; set;} = string.Empty;
    public string? Mood { get; set; }
}