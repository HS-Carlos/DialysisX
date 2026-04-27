using System;
using Game.Api.Models;
using Game.Api.Dtos;

namespace Game.Api.Interfaces;

public interface IGamePersistence
{
    Task SaveGame(ActiveGame game);
    Video? SaveVideo(CreateVideoDto dto);
    List<Video> GetAllVideos();
    Video GetVideoById(int id);
}
