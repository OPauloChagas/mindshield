using Microsoft.EntityFrameworkCore;
using StartupOne.Api.Entities;

namespace StartupOne.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Sector> Sectors => Set<Sector>();
    public DbSet<Collaborator> Collaborators => Set<Collaborator>();
    public DbSet<CheckIn> CheckIns => Set<CheckIn>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasPostgresExtension("vector");

        modelBuilder.Entity<Sector>(entity =>
        {
            entity.ToTable("sectors");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).HasMaxLength(150).IsRequired();
        });

        modelBuilder.Entity<Collaborator>(entity =>
        {
            entity.ToTable("collaborators");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Name).HasMaxLength(150).IsRequired();
            entity.Property(x => x.Role).HasMaxLength(120);
            entity.HasOne(x => x.Sector)
                .WithMany(x => x.Collaborators)
                .HasForeignKey(x => x.SectorId);
        });

        modelBuilder.Entity<CheckIn>(entity =>
        {
            entity.ToTable("checkins");
            entity.HasKey(x => x.Id);
            entity.Property(x => x.Question).HasMaxLength(500).IsRequired();
            entity.Property(x => x.Answer).HasColumnType("text").IsRequired();
            entity.Property(x => x.RiskLevel).HasMaxLength(20).IsRequired();
            entity.Property(x => x.DominantRiskFactor).HasMaxLength(80).IsRequired();
            entity.Property(x => x.Embedding).HasColumnType("vector(768)");
            entity.HasOne(x => x.Collaborator)
                .WithMany(x => x.CheckIns)
                .HasForeignKey(x => x.CollaboratorId);
        });
    }
}
