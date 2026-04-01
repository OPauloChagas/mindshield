using Microsoft.EntityFrameworkCore;
using StartupOne.Api.Data;
using StartupOne.Api.Entities;

namespace StartupOne.Api.Services;

public class Nr1Service(AppDbContext db)
{
    private readonly AppDbContext _db = db;

    private static readonly Dictionary<string, string> RiskLabels = new()
    {
        ["sobrecarga_trabalho"] = "Sobrecarga de trabalho",
        ["pressao_prazo"] = "Pressão por prazo",
        ["conflito_lideranca"] = "Conflito de liderança",
        ["baixa_autonomia"] = "Baixa autonomia",
        ["comunicacao_falha"] = "Comunicação falha",
        ["assedio_indicio"] = "Indícios de assédio",
        ["nao_classificado"] = "Não classificado"
    };

    public async Task<object?> BuildSectorDashboardAsync(int sectorId, CancellationToken cancellationToken = default)
    {
        var sector = await _db.Sectors.FirstOrDefaultAsync(x => x.Id == sectorId, cancellationToken);
        if (sector is null) return null;

        var checkins = await _db.CheckIns
            .Include(x => x.Collaborator)
            .Where(x => x.Collaborator.SectorId == sectorId)
            .OrderByDescending(x => x.CreatedAt)
            .ToListAsync(cancellationToken);

        var grouped = checkins
            .GroupBy(x => x.DominantRiskFactor)
            .Select(g => new
            {
                RiskFactor = Translate(g.Key),
                RawCode = g.Key,
                EvidenceCount = g.Count(),
                AvgRisk = g.Average(x => x.RiskScore),
                Level = ToLevel(g.Average(x => x.RiskScore))
            })
            .OrderByDescending(x => x.EvidenceCount)
            .ThenByDescending(x => x.AvgRisk)
            .Take(5)
            .ToList();

        var last30 = checkins.Where(x => x.CreatedAt >= DateTime.UtcNow.AddDays(-30)).ToList();
        var previous30 = checkins.Where(x => x.CreatedAt < DateTime.UtcNow.AddDays(-30) && x.CreatedAt >= DateTime.UtcNow.AddDays(-60)).ToList();
        var trend = last30.Count.CompareTo(previous30.Count) switch
        {
            > 0 => "aumento",
            < 0 => "queda",
            _ => "estavel"
        };

        return new
        {
            SectorId = sector.Id,
            SectorName = sector.Name,
            TotalCheckIns = checkins.Count,
            AvgRiskScore = checkins.Count == 0 ? 0 : Math.Round(checkins.Average(x => x.RiskScore), 2),
            TopRisks = grouped,
            Trend = trend,
            RecommendedActions = BuildActions(grouped.Select(x => x.RawCode).ToList())
        };
    }

    public async Task<object?> BuildInventoryAsync(int sectorId, CancellationToken cancellationToken = default)
    {
        var sector = await _db.Sectors.FirstOrDefaultAsync(x => x.Id == sectorId, cancellationToken);
        if (sector is null) return null;

        var checkins = await _db.CheckIns
            .Include(x => x.Collaborator)
            .Where(x => x.Collaborator.SectorId == sectorId)
            .ToListAsync(cancellationToken);

        var hazards = checkins
            .GroupBy(x => x.DominantRiskFactor)
            .Select(g => new
            {
                RiskFactor = Translate(g.Key),
                SourceCircumstances = SuggestSource(g.Key),
                RiskLevel = ToLevel(g.Average(x => x.RiskScore)),
                EvidenceCount = g.Count()
            })
            .OrderByDescending(x => x.EvidenceCount)
            .ToList();

        return new
        {
            Sector = sector.Name,
            ProcessEnvironment = $"Rotina operacional do setor {sector.Name}",
            Activities = new[] { "Check-ins emocionais", "Feedbacks internos", "Análise preventiva de sinais psicossociais" },
            Hazards = hazards
        };
    }

    public async Task<object?> BuildActionPlanAsync(int sectorId, CancellationToken cancellationToken = default)
    {
        var dashboard = await BuildSectorDashboardAsync(sectorId, cancellationToken);
        if (dashboard is null) return null;

        var sector = await _db.Sectors.FirstAsync(x => x.Id == sectorId, cancellationToken);
        var risks = await _db.CheckIns
            .Include(x => x.Collaborator)
            .Where(x => x.Collaborator.SectorId == sectorId)
            .GroupBy(x => x.DominantRiskFactor)
            .OrderByDescending(g => g.Count())
            .Select(g => g.Key)
            .Take(3)
            .ToListAsync(cancellationToken);

        return new
        {
            SectorId = sectorId,
            SectorName = sector.Name,
            Actions = BuildActions(risks).Select((action, index) => new
            {
                Id = index + 1,
                Action = action,
                Owner = "RH/SST",
                DueDate = DateTime.UtcNow.Date.AddDays(15 + (index * 7)),
                Status = "pendente"
            })
        };
    }

    private static string Translate(string code) => RiskLabels.GetValueOrDefault(code, code);

    private static string ToLevel(decimal score) => score switch
    {
        >= 0.75m => "critico",
        >= 0.50m => "alto",
        >= 0.25m => "medio",
        _ => "baixo"
    };

    private static string SuggestSource(string code) => code switch
    {
        "sobrecarga_trabalho" => "Acúmulo de tarefas, picos operacionais e distribuição inadequada de demanda",
        "pressao_prazo" => "Metas agressivas, prazos curtos e urgências recorrentes",
        "conflito_lideranca" => "Mudanças sem alinhamento, baixa previsibilidade e conflitos com liderança",
        "baixa_autonomia" => "Controle excessivo e pouca liberdade para tomada de decisão",
        "comunicacao_falha" => "Informações desencontradas, falhas de alinhamento e ruído operacional",
        "assedio_indicio" => "Relatos com indícios de constrangimento, ameaça ou humilhação",
        _ => "Sinais dispersos sem classificação conclusiva"
    };

    private static List<string> BuildActions(List<string> codes)
    {
        var actions = new List<string>();

        foreach (var code in codes.Distinct())
        {
            switch (code)
            {
                case "sobrecarga_trabalho":
                    actions.Add("Revisar distribuição de demandas e priorização semanal do setor.");
                    break;
                case "pressao_prazo":
                    actions.Add("Mapear picos operacionais, prazos críticos e necessidade de reforço de equipe.");
                    break;
                case "conflito_lideranca":
                    actions.Add("Promover ritual de alinhamento com liderança e rotina estruturada de feedback.");
                    break;
                case "baixa_autonomia":
                    actions.Add("Rever fluxos com excesso de aprovação e ampliar autonomia operacional com controle adequado.");
                    break;
                case "comunicacao_falha":
                    actions.Add("Padronizar canais de comunicação e criar checkpoint semanal de alinhamento.");
                    break;
                case "assedio_indicio":
                    actions.Add("Acionar protocolo interno de apuração e reforçar canal seguro de escuta.");
                    break;
            }
        }

        if (actions.Count == 0)
        {
            actions.Add("Manter monitoramento preventivo e reforçar comunicação sobre canais de apoio.");
        }

        return actions;
    }
}
