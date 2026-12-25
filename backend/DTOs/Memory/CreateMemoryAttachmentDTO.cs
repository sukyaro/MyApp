
using System.ComponentModel.DataAnnotations;

namespace MyApp.Api.DTOs.Memory;

public class CreateMemoryAttachmentDTO
{
    [Required]   
    [MaxLength(255)]
    public string FileName { get; set;} = string.Empty;
    
    [Required]
    [MaxLength(1000)]
    public string LocalUri { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string MediaType { get; set; } = string.Empty;

    public long? FileSizeBytes { get; set;}
    public double? Latitude { get; set;}
    public double? Longitude { get; set; }
}