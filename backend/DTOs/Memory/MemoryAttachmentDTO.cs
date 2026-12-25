
namespace MyApp.Api.DTOs.Memory;

public class MemoryAttachmentDTO
{
    public Guid Id { get; set;}
    public Guid MemoryId { get; set; }
    public string FileName { get; set;} = string.Empty;
    public string LocalUri { get; set; } = string.Empty;
    public string MediaType { get; set; } = string.Empty;
    public long? FileSizeBytes { get; set;}
    public double? Latitude { get; set;}
    public double? Longitude { get; set; }
    public DateTime CreatedAtUtc { get; set; }
}