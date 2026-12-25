
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyApp.Api.Data;
using MyApp.Api.Models;
using MyApp.Api.DTOs.Memory;
using System.Net.Mail;

namespace MyApp.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/memories")]
public class MemoriesConstoller: ControllerBase
{
    private readonly AppDbContext _db;

    public MemoriesConstoller(AppDbContext db)
    {
        _db = db;
    }

    private Guid? GetUserId()
    {
        var userId = User.FindFirst("sub")?.Value;
        return Guid.TryParse(userId, out var id) ? id : null;
    }


    // GET: api/memories
    [HttpGet]
    public async Task<ActionResult<IEnumerable<MemoryDTO>>> GetMemories()
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized();
        }

        var memories = await _db.Memories
            .AsNoTracking()
            .Include(memory => memory.Attachments)
            .Where(memory => memory.UserId == userId.Value)
            .OrderByDescending(memory => memory.MemoryDate)
            .ToListAsync();

        return Ok(memories.Select(MapToDto));
    }



    // GET: api/memory/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<MemoryDTO>> GetMemory(Guid id)
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized();
        }

        var memory = await _db.Memories
            .AsNoTracking()
            .Include(memory => memory.Attachments)
            .FirstOrDefaultAsync(memory => memory.Id == id && memory.UserId == userId);

        if (memory == null)
        {
            return NotFound();
        }

        return Ok(MapToDto(memory));
    }



    // POST: api/memory
    [HttpPost]
    public async Task<ActionResult<MemoryDTO>> CreateMemory(CreateMemoryDTO memory)
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized();
        }

        if (string.IsNullOrWhiteSpace(memory.Title))
        {
            return BadRequest("A memory has to have a title");
        }

        if (memory.MemoryDate == default)
        {
            return BadRequest("A memory date is required");
        }

        var now = DateTime.UtcNow;

        var newMemory = new Memory
        {
            Id = Guid.NewGuid(),
            UserId = userId.Value,
            Title = memory.Title.Trim(),
            Description = memory.Description,
            MemoryDate = memory.MemoryDate,
            Category = memory.Category,
            Latitude = memory.Latitude,
            Longitude = memory.Longitude,
            LocationName = memory.LocationName,
            CreatedAtUtc = now,
            ModifiedAtUtc = now
        };

        _db.Memories.Add(newMemory);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetMemory), new { id = newMemory.Id }, MapToDto(newMemory));
    }



    // PUT: api/memories/{id}
    [HttpPut("{id}")]
    public async Task<ActionResult<MemoryDTO>> UpdateMemory(Guid id, UpdateMemoryDTO updatedMemory)
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized();
        }

        if (string.IsNullOrWhiteSpace(updatedMemory.Title))
        {
            return BadRequest("A memory has to have a title");
        }

        if (updatedMemory.MemoryDate == default)
        {
            return BadRequest("A memory date is required");
        }

        var memory = await _db.Memories
            .Include(memory => memory.Attachments)
            .FirstOrDefaultAsync(memory => memory.Id == id && memory.UserId == userId.Value);

        if (memory == null) {
            return NotFound();
        }

        memory.Title = updatedMemory.Title;
        memory.Description = updatedMemory.Description;
        memory.MemoryDate = updatedMemory.MemoryDate;
        memory.Category = updatedMemory.Category;
        memory.Latitude = updatedMemory.Latitude;
        memory.Longitude = updatedMemory.Longitude;
        memory.LocationName = updatedMemory.LocationName;
        memory.ModifiedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(MapToDto(memory));
    }



    // DELETE: api/memories/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteMemory(Guid id)
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized();
        }

        var memory = await _db.Memories
            .Include(memory => memory.Attachments)
            .FirstOrDefaultAsync(memory => memory.Id == id && memory.UserId == userId.Value);

        if (memory == null) {
            return NotFound();
        }

        _db.Memories.Remove(memory);
        await _db.SaveChangesAsync();

        return NoContent();       
    }



    // POST: api/memories/{id}/attachments
    [HttpPost("{id}/attachments")]
    public async Task<ActionResult<MemoryAttachmentDTO>> AddAttachment(Guid id, CreateMemoryAttachmentDTO createMemory)
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized();
        }

        var memory = await _db.Memories
            .FirstOrDefaultAsync(memory => memory.Id == id && memory.UserId == userId.Value);

        if (memory == null) {
            return NotFound();
        }      

        var attachment = new MemoryAttachment
        {
            Id = Guid.NewGuid(),
            MemoryId = memory.Id,
            FileName = createMemory.FileName,
            LocalUri = createMemory.LocalUri,
            MediaType = createMemory.MediaType,
            FileSizeBytes = createMemory.FileSizeBytes,
            Latitude = createMemory.Latitude,
            Longitude = createMemory.Longitude,
            CreatedAtUtc = DateTime.UtcNow
        };

        _db.MemoryAttachment.Add(attachment);
        memory.ModifiedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        return Ok(MapAttachmentToDto(attachment));
    }



    // DELETE: api/memories/{id}/attachments/{attachmentId}
    [HttpDelete("{id}/attachments/{attachmentId}")]
    public async Task<IActionResult> DeleteAttachment(Guid id, Guid attachmentId)
    {
        var userId = GetUserId();

        if (userId == null)
        {
            return Unauthorized();
        }

        var memory = await _db.Memories
            .FirstOrDefaultAsync(memory => memory.Id == id && memory.UserId == userId.Value);

        if (memory == null) {
            return NotFound();
        }   

        var attachment = await _db.MemoryAttachment
            .FirstOrDefaultAsync(a => a.Id == attachmentId && a.MemoryId == memory.Id);

        if (attachment == null)
        {
            return NotFound();
        }        

        _db.MemoryAttachment.Remove(attachment);

        memory.ModifiedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return NoContent();
    }




    // Maps a Memory entity to its DTO
    private static MemoryDTO MapToDto(Memory memory)
    {
        return new MemoryDTO
        {
            Id = memory.Id,
            Title = memory.Title,
            Description = memory.Description,
            MemoryDate = memory.MemoryDate,
            Category = memory.Category,
            Latitude = memory.Latitude,
            Longitude = memory.Longitude,
            LocationName = memory.LocationName,
            CreatedAtUtc = memory.CreatedAtUtc,
            ModifiedAtUtc = memory.ModifiedAtUtc,
            Attachments = memory.Attachments
                .Select(MapAttachmentToDto)
                .ToList()
        };
    }

    // Maps an attachment entity to its DTO
    private static MemoryAttachmentDTO MapAttachmentToDto(
        MemoryAttachment attachment)
    {
        return new MemoryAttachmentDTO
        {
            Id = attachment.Id,
            MemoryId = attachment.MemoryId,
            FileName = attachment.FileName,
            LocalUri = attachment.LocalUri,
            MediaType = attachment.MediaType,
            FileSizeBytes = attachment.FileSizeBytes,
            Latitude = attachment.Latitude,
            Longitude = attachment.Longitude,
            CreatedAtUtc = attachment.CreatedAtUtc
        };
    }
}