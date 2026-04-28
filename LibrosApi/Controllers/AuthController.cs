using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using LibrosApi.Data;
using LibrosApi.Models;

namespace LibrosApi.Controllers;

[Route("api/[controller]")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;

    public AuthController(AppDbContext context)
    {
        _context = context;
    }

    [HttpPost("register")]
    public async Task<ActionResult<User>> Register(User user)
    {
        _context.Users.Add(user);
        await _context.SaveChangesAsync();
        return Ok(new { message = "Usuario registrado con éxito" });
    }

    [HttpPost("login")]
    public async Task<ActionResult> Login(User user)
    {
        var dbUser = await _context.Users
            .FirstOrDefaultAsync(u => u.Username == user.Username && u.PasswordHash == user.PasswordHash);

        if (dbUser == null) return Unauthorized("Credenciales incorrectas");

        return Ok(new { username = dbUser.Username });
    }
}