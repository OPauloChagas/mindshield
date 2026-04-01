namespace StartupOne.Api.Entities;

public class Sector
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public List<Collaborator> Collaborators { get; set; } = [];
}
