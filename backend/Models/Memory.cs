
using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace MyApp.Api.Models;

[Index(nameof(UserId), nameof(MemoryDate))]
public class Memory
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    [MaxLength(200)]
    public string Title {get; set;} = string.Empty;
    public string? Description {get; set;}
    public DateTime MemoryDate { get; set; }

    [MaxLength(50)]
    public string? Category { get; set; }
    public double? Latitude { get; set;} 
    public double? Longitude { get; set; }

    public string? LocationName { get; set; }
    public DateTime CreatedAtUtc { get; set;}
    public DateTime ModifiedAtUtc { get; set;}
    public ICollection<MemoryAttachment> Attachments { get; set;} = new List<MemoryAttachment>();
}