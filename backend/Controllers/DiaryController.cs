using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyApp.Api.Data;
using MyApp.Api.Models;
using MyApp.Api.DTOs.Diary;
using System.Security.Claims;

namespace MyApp.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/diary")]
public class DiaryController : ControllerBase
{
    private readonly AppDbContext _db;

    public DiaryController(AppDbContext db)
    {
        _db = db;
    }

    private Guid GetUserId()
    {
        var userId = User.FindFirst("sub")?.Value;

        if (!Guid.TryParse(userId, out var parsedUserId))
        {
            throw new UnauthorizedAccessException("Invalid user ID.");
        }

        return parsedUserId;
    }



    // GET: api/diary
    [HttpGet]
    public async Task<ActionResult<IEnumerable<DiaryEntryDTO>>> GetEntries()
    {
        var userId = GetUserId();
        var entries = await _db.DiaryEntries
            .Where(entry => entry.UserId == userId)
            .OrderByDescending(entry => entry.UpdatedAtUtc)
            .Select(entry => new DiaryEntryDTO
            {
                Id = entry.Id,
                Title = entry.Title,
                Content = entry.Content,
                Mood = entry.Mood,
                IsDraft = entry.IsDraft,
                CreatedAtUtc = entry.CreatedAtUtc,
                UpdatedAtUtc = entry.UpdatedAtUtc
            })
        .ToListAsync();

        return Ok(entries);
    }



    // GET: api/diary/{id}
    [HttpGet("{id}")]
    public async Task<ActionResult<DiaryEntryDTO>> GetEntry(Guid id)
    {
        var userId = GetUserId();
        var entry = await _db.DiaryEntries
            .Where(entry => entry.UserId == userId && entry.Id == id)
            .OrderByDescending(entry => entry.UpdatedAtUtc)
            .Select(entry => new DiaryEntryDTO
            {
                Id = entry.Id,
                Title = entry.Title,
                Content = entry.Content,
                Mood = entry.Mood,
                IsDraft = entry.IsDraft,
                CreatedAtUtc = entry.CreatedAtUtc,
                UpdatedAtUtc = entry.UpdatedAtUtc
            })
        .FirstOrDefaultAsync();

        if (entry == null)
        {
            return NotFound();
        }

        return Ok(entry);
    }


    // POST: api/diary
    [HttpPost]
    public async Task<ActionResult<DiaryEntryDTO>> CreateEntry(DiaryEntryDTO entryDTO)
    {
        var userID = GetUserId();
        var now = DateTime.UtcNow;

        var entry = new DiaryEntry
        {
            Id = Guid.NewGuid(),
            UserId = userID,
            Title = entryDTO.Title,
            Content = entryDTO.Content,
            Mood = entryDTO.Mood,
            IsDraft = entryDTO.IsDraft,
            CreatedAtUtc = now,
            UpdatedAtUtc = now
        };

        _db.DiaryEntries.Add(entry);
        await _db.SaveChangesAsync();

        var result = new DiaryEntryDTO
        {
            Id = entry.Id,
            Title = entry.Title,
            Content = entry.Content,
            Mood = entry.Mood,
            IsDraft = entry.IsDraft,
            CreatedAtUtc = entry.CreatedAtUtc,
            UpdatedAtUtc = entry.UpdatedAtUtc
        };

        return CreatedAtAction(nameof(GetEntry), new { id = entry.Id}, result);
    }


    // PUT: api/diary/{id}
    [HttpPut("{id}")]
    public async Task<ActionResult<DiaryEntryDTO>> UpdateEntry(Guid id, DiaryEntryDTO entryDTO)
    {
        var userId = GetUserId();
        var entry = await _db.DiaryEntries.FirstOrDefaultAsync(entry => entry.Id == id && entry.UserId == userId);

        if (entry == null)
        {
            return NotFound();
        }

        if (!entryDTO.IsDraft &&
            (string.IsNullOrWhiteSpace(entryDTO.Title) || string.IsNullOrWhiteSpace(entryDTO.Content)))
        {
            return BadRequest("Title and Content cannot be empty when publishing.");
        }

        entry.Title = entryDTO.Title;
        entry.Content = entryDTO.Content;
        entry.Mood = entryDTO.Mood;
        entry.IsDraft = entryDTO.IsDraft;
        entry.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync();
        
        return Ok(new DiaryEntryDTO
        {
            Id = entry.Id,
            Title = entry.Title,
            Content = entry.Content,
            Mood = entry.Mood,
            IsDraft = entry.IsDraft,
            CreatedAtUtc = entry.CreatedAtUtc,
            UpdatedAtUtc = entry.UpdatedAtUtc
        });
    }


    // DELETE: api/diary/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteEntry(Guid id)
    {
        var userId = GetUserId();
        var entry = await _db.DiaryEntries
            .Where(entry => entry.UserId == userId && entry.Id == id).FirstOrDefaultAsync();

        if (entry == null)
        {
            return NotFound();
        }

        _db.DiaryEntries.Remove(entry);
        await _db.SaveChangesAsync();

        return Ok("The diary entryhas been rewmoved.");
    }
}