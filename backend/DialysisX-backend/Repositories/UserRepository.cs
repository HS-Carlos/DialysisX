using Microsoft.EntityFrameworkCore;
using Interfaces;
using Models;
using Data;

namespace Repositories;

public class UserRepository : IUserRepository
{
    private readonly ApplicationDbContext _context; //This just DbContext.cs 

    public UserRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<User?> GetUserByUsernameAsync(string username)
    {
        return await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
    }

    public async Task CreateUserAsync(User user)
    {
        //Looks like magic but it's entity framework core
        await _context.Users.AddAsync(user); 
        await _context.SaveChangesAsync(); 
    }

    public async Task UpdateUserAsync(User user)
    {
        //If u reading this I hope you have a good day 
        _context.Users.Update(user);
        await _context.SaveChangesAsync();
    }

    public async Task<bool> UserExistsAsync(string email, string username, string phoneNumber) 
    {
        return await _context.Users.AnyAsync(u => 
            u.Email == email || 
            u.Username == username || 
            u.PhoneNumber == phoneNumber);
    }
}