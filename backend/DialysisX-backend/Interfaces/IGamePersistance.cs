using System;
using Models;
using DTOs;

namespace Interfaces;

public interface IGamePersistence
{
    Task SaveGame(ActiveGame game);
    VideoRoute? SaveVideo(CreateVideoDto dto);
    List<VideoRoute> GetAllVideos();
    VideoRoute? GetVideoById(string id);
}
