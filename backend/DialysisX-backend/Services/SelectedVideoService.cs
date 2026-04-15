namespace Services;

public class SelectedVideoService
{
    public string? SelectedVideoId { get; private set; }

    public void SetSelectedVideo(string videoId)
    {
        SelectedVideoId = videoId;
    }

    public void ClearSelectedVideo()
    {
        SelectedVideoId = null;
    }
}
