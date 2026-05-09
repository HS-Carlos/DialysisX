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

    //I know we already have get user by username but for updating the profile email, phone, etc this is better
    public async Task<User?> GetUserByIdAsync(string id)
    {
        return await _context.Users.FindAsync(id);
    }

    //This is also to avoid collisions when updating the profile data
    public async Task<bool> IsEmailOrPhoneTakenByAnotherUserAsync(string excludeUserId, string? email, string? phoneNumber)
    {
        // Look in the db only if there is any field to be updated
        if (string.IsNullOrEmpty(email) && string.IsNullOrEmpty(phoneNumber)) return false;

        return await _context.Users.AnyAsync(u => 
            u.Id != excludeUserId && // Exclude the same user to avoid a false collision with own data
            (
                (!string.IsNullOrEmpty(email) && u.Email == email) || 
                (!string.IsNullOrEmpty(phoneNumber) && u.PhoneNumber == phoneNumber)
            )
        );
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