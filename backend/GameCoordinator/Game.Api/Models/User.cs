using System;

namespace Game.Api.Models;

public class User
{
    public int Id { get; set; }
    public required string Name { get; set; } = null!;
    public double DistanceCovered { get; set; }
    public required string Username { get; set; } = null!;
    public required string Email { get; set; } = null!;
    public required string PasswordHash { get; set; } = null!;
}


public class UserConnection
{
    public string? Browser { get; set; }
    public string? Mobile { get; set; }
    public string? UserName { get; set; }
}