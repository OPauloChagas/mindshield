using Pgvector;

namespace StartupOne.Api.Entities;

public class CheckIn
{
    public int Id { get; set; }
    public int CollaboratorId { get; set; }
    public Collaborator Collaborator { get; set; } = default!;
    public string Question { get; set; } = string.Empty;
    public string Answer { get; set; } = string.Empty;
    public decimal RiskScore { get; set; }
    public string RiskLevel { get; set; } = "baixo";
    public string DominantRiskFactor { get; set; } = "nao_classificado";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public Vector Embedding { get; set; } = default!;
}
