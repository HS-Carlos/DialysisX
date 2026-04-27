using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Text.Json;
using Models;
namespace Networking;

public class UdpClientService
{
    private readonly UdpClient _udpClient;
    private readonly IPEndPoint _endPoint;


    public UdpClientService()
    {
        _udpClient = new();
        //TODO: Put the real IP address and Port Number of the game coordination 
        _endPoint = new(IPAddress.Parse("167.67.42.13"), 5001);
    }

    public void SendState(Dictionary<string, PlayerState> state)
    {
        var json = JsonSerializer.Serialize(state);
        var bytes = Encoding.UTF8.GetBytes(json);

        _udpClient.Send(bytes, bytes.Length, _endPoint);
    }

}