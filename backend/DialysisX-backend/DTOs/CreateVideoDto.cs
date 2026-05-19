using System.ComponentModel.DataAnnotations;

namespace DTOs;

public record CreateVideoDto(
    [Required] [StringLength(200)] string RouteName,
    [Required] string Thumbnail,
    [Required] string PlaybackId,
    [Required] double Duration,
    string? City = null
);
