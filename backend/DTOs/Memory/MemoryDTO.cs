
namespace MyApp.Api.DTOs.Memory;

public class MemoryDTO
{
    public Guid Id { get; set; }
    public string Title {get; set;} = string.Empty;
    public string? Description {get; set;}
    public DateTime MemoryDate { get; set; }
    public string? Category { get; set; }
    public double? Latitude { get; set;} 
    public double? Longitude { get; set; }
    public string? LocationName { get; set; }
    public DateTime CreatedAtUtc { get; set;}
    public DateTime ModifiedAtUtc { get; set;}
    public List<MemoryAttachmentDTO> Attachments { get; set;} = new();
}