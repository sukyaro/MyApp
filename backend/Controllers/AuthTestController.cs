using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MyApp.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthTestController : ControllerBase
{
    [Authorize]
    [HttpGet]
    public IActionResult GetProtectedResource()
    {
        return Ok(new
        {
            message = "You are authenticated",
            userId = User.FindFirst("sub")?.Value,
            email = User.FindFirst("email")?.Value
        });
    }
}