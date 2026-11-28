using System.ComponentModel.DataAnnotations;

namespace MyApp.Api.DTOs;

public class CreateUserDTO
{
    [Required]
    [StringLength(30, MinimumLength = 3)]
    public string Name {get; set;} = string.Empty;
}