using Microsoft.EntityFrameworkCore;
using Pgvector;
using Pgvector.EntityFrameworkCore;
using StartupOne.Api.Data;
using StartupOne.Api.Entities;

namespace StartupOne.Api.Services;

public class XaiService(AppDbContext db)
{
    private readonly AppDbContext _db = db;

    public async Task<object> ExplainAsync(CheckIn checkIn, RiskAnalysisResult analysis, CancellationToken cancellationToken = default)
    {
        var similar = await _db.CheckIns
            .Where(x => x.Id != checkIn.Id)
            .OrderBy(x => x.Embedding.CosineDistance(checkIn.Embedding))
            .Take(3)
            .Select(x => new
            {
                x.Id,
                x.Answer,
                x.DominantRiskFactor,
                x.RiskLevel
            })
            .ToListAsync(cancellationToken);

        var confidence = Math.Min(0.95m,
            0.35m +
            (analysis.MatchedTerms.Count() * 0.08m) +
            (similar.Count * 0.07m));

        return new
        {
            Explanation = new
            {
                DominantRiskFactor = analysis.DominantRiskFactor,
                MatchedTerms = analysis.MatchedTerms,
                MatchedByRiskFactor = analysis.MatchedByRiskFactor,
                SimilarCases = similar,
                EvidenceCount = similar.Count,
                Confidence = Math.Round(confidence, 2),
                Notes = "XAI simplificada para MVP. A resposta indica evidências semânticas e termos encontrados, sem substituir validação humana por RH, SST ou psicólogo."
            }
        };
    }

    public async Task<object> ExplainByTextAsync(Vector embedding, CancellationToken cancellationToken = default)
    {
        var similar = await _db.CheckIns
            .OrderBy(x => x.Embedding.CosineDistance(embedding))
            .Take(5)
            .Select(x => new
            {
                x.Id,
                x.CollaboratorId,
                x.Answer,
                x.DominantRiskFactor,
                x.RiskLevel,
                x.CreatedAt
            })
            .ToListAsync(cancellationToken);

        return new { SimilarCases = similar };
    }
}
