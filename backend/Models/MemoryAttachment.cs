
using System.ComponentModel.DataAnnotations;

namespace MyApp.Api.Models;

public class MemoryAttachment
{
    public Guid Id { get; set;}
    public Guid MemoryId { get; set;}
    
    [MaxLength(255)]
    public string FileName { get; set;} = string.Empty;
    
    [MaxLength(1000)]
    public string LocalUri { get; set; } = string.Empty;

    [MaxLength(20)]
    public string MediaType { get; set; } = string.Empty;

    public long? FileSizeBytes { get; set;}
    public double? Latitude { get; set;}
    public double? Longitude { get; set; }
    public DateTime CreatedAtUtc { get; set; }
    public Memory Memory { get; set; } = null!;
}