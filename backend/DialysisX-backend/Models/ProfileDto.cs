namespace Models;
public class ProfileDto
{
    //These are what the profile screen in the phone app is going to get through the API
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public double TotalKilometers { get; set; }
    public int SessionsPlayed { get; set; }
}