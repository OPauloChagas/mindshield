namespace StartupOne.Api.Services;

public class RiskAnalysisService
{
    private static readonly Dictionary<string, Dictionary<string, decimal>> RiskDictionary =
        new(StringComparer.OrdinalIgnoreCase)
        {
            ["sobrecarga_trabalho"] = new(StringComparer.OrdinalIgnoreCase)
            {
                ["cansado"] = 0.12m,
                ["exausto"] = 0.20m,
                ["sem energia"] = 0.18m,
                ["muita demanda"] = 0.18m,
                ["volume de demandas"] = 0.18m,
                ["sobrecarregado"] = 0.22m,
                ["esgotado"] = 0.25m,
                ["dar conta"] = 0.15m,
                ["insustentavel"] = 0.25m,
                ["ritmo puxado"] = 0.12m,
                ["carga de trabalho"] = 0.16m
            },
            ["pressao_prazo"] = new(StringComparer.OrdinalIgnoreCase)
            {
                ["prazo"] = 0.14m,
                ["meta"] = 0.12m,
                ["cobranca"] = 0.14m,
                ["urgente"] = 0.10m,
                ["fechamento"] = 0.12m,
                ["pressao"] = 0.16m,
                ["muita pressao"] = 0.20m,
                ["acima do normal"] = 0.10m
            },
            ["conflito_lideranca"] = new(StringComparer.OrdinalIgnoreCase)
            {
                ["lider"] = 0.10m,
                ["lideranca"] = 0.12m,
                ["gestor"] = 0.12m,
                ["chefia"] = 0.12m,
                ["mudanca em cima da hora"] = 0.18m,
                ["sem apoio"] = 0.20m,
                ["microgerenciamento"] = 0.18m
            },
            ["baixa_autonomia"] = new(StringComparer.OrdinalIgnoreCase)
            {
                ["sem autonomia"] = 0.18m,
                ["nao posso decidir"] = 0.18m,
                ["microgerenciamento"] = 0.18m,
                ["controle excessivo"] = 0.18m
            },
            ["comunicacao_falha"] = new(StringComparer.OrdinalIgnoreCase)
            {
                ["comunicacao"] = 0.08m,
                ["desalinhado"] = 0.10m,
                ["informacao desencontrada"] = 0.14m,
                ["confuso"] = 0.10m
            },
            ["assedio_indicio"] = new(StringComparer.OrdinalIgnoreCase)
            {
                ["humilhacao"] = 0.30m,
                ["constrangimento"] = 0.28m,
                ["assedio"] = 0.35m,
                ["medo"] = 0.18m,
                ["ameaca"] = 0.30m
            },
            ["esgotamento_emocional"] = new(StringComparer.OrdinalIgnoreCase)
            {
                ["burnout"] = 0.35m,
                ["ansioso"] = 0.16m,
                ["impacto emocional"] = 0.22m,
                ["desmotivado"] = 0.14m,
                ["no limite"] = 0.25m,
                ["nao consigo desligar"] = 0.20m,
                ["forte impacto emocional"] = 0.30m,
                ["emocionalmente abalado"] = 0.30m
            }
        };

    public RiskAnalysisResult Analyze(string text)
    {
        if (string.IsNullOrWhiteSpace(text))
        {
            return new RiskAnalysisResult(0m, "baixo", "nao_classificado", [], []);
        }

        var normalized = Normalize(text);

        var matches = new Dictionary<string, List<string>>(StringComparer.OrdinalIgnoreCase);
        var factorScores = new Dictionary<string, decimal>(StringComparer.OrdinalIgnoreCase);

        foreach (var riskFactor in RiskDictionary)
        {
            var foundTerms = new List<string>();
            decimal factorScore = 0m;

            foreach (var term in riskFactor.Value)
            {
                if (normalized.Contains(term.Key))
                {
                    foundTerms.Add(term.Key);
                    factorScore += term.Value;
                }
            }

            if (foundTerms.Count > 0)
            {
                matches[riskFactor.Key] = foundTerms.Distinct().ToList();
                factorScores[riskFactor.Key] = factorScore;
            }
        }

        var allTerms = matches
            .SelectMany(x => x.Value)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();

        var totalScore = factorScores.Sum(x => x.Value);

        // bônus por variedade de sinais
        totalScore += allTerms.Count * 0.03m;

        var score = Math.Min(1m, totalScore);

        var level = score switch
        {
            >= 0.80m => "critico",
            >= 0.55m => "alto",
            >= 0.25m => "medio",
            _ => "baixo"
        };

        var dominant = factorScores
            .OrderByDescending(x => x.Value)
            .Select(x => x.Key)
            .FirstOrDefault() ?? "nao_classificado";

        return new RiskAnalysisResult(
            score,
            level,
            dominant,
            matches,
            allTerms);
    }

    private static string Normalize(string text)
    {
        return text
            .ToLowerInvariant()
            .Replace("á", "a")
            .Replace("à", "a")
            .Replace("ã", "a")
            .Replace("â", "a")
            .Replace("é", "e")
            .Replace("ê", "e")
            .Replace("í", "i")
            .Replace("ó", "o")
            .Replace("ô", "o")
            .Replace("õ", "o")
            .Replace("ú", "u")
            .Replace("ç", "c");
    }
}

public record RiskAnalysisResult(
    decimal RiskScore,
    string RiskLevel,
    string DominantRiskFactor,
    Dictionary<string, List<string>> MatchedByRiskFactor,
    List<string> MatchedTerms);