namespace StartupOne.Api.Entities;

public class Collaborator
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Role { get; set; }
    public int SectorId { get; set; }
    public Sector Sector { get; set; } = default!;
    public List<CheckIn> CheckIns { get; set; } = [];
}
