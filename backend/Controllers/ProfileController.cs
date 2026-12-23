using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyApp.Api.Data;
using MyApp.Api.DTOs;
using MyApp.Api.Models;

namespace MyApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProfileController : ControllerBase
{
    private readonly AppDbContext _db;

    public ProfileController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<Profile>> GetProfile()
    {
        var userIdClaim = User.FindFirst("sub")?.Value;

        if (userIdClaim == null)
        {
            return Unauthorized();
        }

        var userId = Guid.Parse(userIdClaim);
        var profile = await _db.Profiles.FirstOrDefaultAsync(p => p.Id == userId);

        if (profile == null)
        {
            profile = new Profile
            {
                Id = userId,
                DisplayName = "New User",
                CreatedAtUtc = DateTime.UtcNow,
                UpdatedAtUtc = DateTime.UtcNow
            };

            _db.Profiles.Add(profile);
            await _db.SaveChangesAsync();
        }

        return Ok(profile);
    }

    [HttpPut]
    public async Task<ActionResult> UpdateProfile(UpdateProfileDTO updateProfileDto)
    {
        var userIdClaim = User.FindFirst("sub")?.Value;

        if (userIdClaim == null)
        {
            return Unauthorized();
        }

        var userId = Guid.Parse(userIdClaim);
        var profile = await _db.Profiles.FirstOrDefaultAsync(p => p.Id == userId);

        if (profile == null)
        {
            profile = new Profile
            {
                Id = userId,
                DisplayName = updateProfileDto.DisplayName ?? "New User",
                CreatedAtUtc = DateTime.UtcNow,
                UpdatedAtUtc = DateTime.UtcNow
            };

            _db.Profiles.Add(profile);
        }

        profile.DisplayName = updateProfileDto.DisplayName ?? profile.DisplayName;
        profile.UpdatedAtUtc = DateTime.UtcNow;


        await _db.SaveChangesAsync();
        return Ok(profile);
    }
}