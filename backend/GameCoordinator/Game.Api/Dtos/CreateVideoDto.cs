namespace Game.Api.Dtos;
using System.ComponentModel.DataAnnotations;
public record CreateVideoDto(
    [Required] [StringLength(200)] string Title,
    [Required] string ThumbnailUrl,
    [Required] string Url,
    [Required] double Length,
    [Required] double Distance
);
