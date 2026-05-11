using System.ComponentModel.DataAnnotations;

namespace DTOs;

public record CreateGameDto(
    [Required]string VideoId,
    [Required]string OwnerUserId
);
