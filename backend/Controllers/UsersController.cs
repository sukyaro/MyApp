using Microsoft.AspNetCore.Mvc;
using MyApp.Api.Models;
using MyApp.Api.Data;
using Microsoft.EntityFrameworkCore;
using MyApp.Api.DTOs;

namespace backend.Controllers;


[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;
    public UsersController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<UserDTO>>> GetUsers()
    {
        var users = await _db.Users
            .Select(user => new UserDTO
            {
                Id = user.Id,
                Name = user.Name,
                CreatedAt = user.CreatedAt
            })
            .ToListAsync();
        
        return Ok(users);
    }

    [HttpPost]
    public async Task<ActionResult<UserDTO>> CreateUser(CreateUserDTO user)
    {
        var newUser = new User
        {
            Name = user.Name
        };

        _db.Users.Add(newUser);
        await _db.SaveChangesAsync();

        var userDTO = new UserDTO
        {
            Id = newUser.Id,
            Name = newUser.Name,
            CreatedAt = newUser.CreatedAt
        };

        return CreatedAtAction(nameof(GetUsers), userDTO);
    }


    [HttpGet("{id}")]
    public async Task<ActionResult<UserDTO>> GetUserById(int id)
    {
        var user = await _db.Users
            .Where(user => user.Id == id)
            .Select(user => new UserDTO
            {
                Id = user.Id,
                Name = user.Name,
                CreatedAt = user.CreatedAt
            })
            .FirstOrDefaultAsync();

        if (user == null)
        {
            return NotFound();
        }

        return Ok(user);
    }

    [HttpGet("name/{name}")]
    public async Task<ActionResult<UserDTO>> GetUserByName(string name)
    {
        var user = await _db.Users
            .Where(user => user.Name == name)
            .Select(user => new UserDTO
            {
                Id = user.Id,
                Name = user.Name,
                CreatedAt = user.CreatedAt
            })
            .FirstOrDefaultAsync();

        if (user == null)
        {
            return NotFound();
        }

        return Ok(user);
    }


    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null)
        {
            return NotFound();
        }

        _db.Users.Remove(user);
        await _db.SaveChangesAsync();
        return Ok(id);
    }
}