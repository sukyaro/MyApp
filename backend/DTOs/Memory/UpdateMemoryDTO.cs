
using System.ComponentModel.DataAnnotations;

namespace MyApp.Api.DTOs.Memory;

public class UpdateMemoryDTO
{
    [Required]
    [MaxLength(200)]
    public string Title {get; set;} = string.Empty;
    public string? Description {get; set;}
    public DateTime MemoryDate { get; set; }

    [MaxLength(50)]
    public string? Category { get; set; }
    public double? Latitude { get; set;} 
    public double? Longitude { get; set; }

    public string? LocationName { get; set; }
}