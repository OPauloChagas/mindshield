using System.Net.Http.Json;
using Pgvector;

namespace StartupOne.Api.Services;

public class EmbeddingService(IHttpClientFactory factory, IConfiguration configuration)
{
    private readonly HttpClient _httpClient = factory.CreateClient();
    private readonly IConfiguration _configuration = configuration;

    public async Task<Vector> GenerateAsync(string text, CancellationToken cancellationToken = default)
    {
        var baseUrl = _configuration["Ollama:BaseUrl"] ?? throw new InvalidOperationException("Ollama:BaseUrl nao configurado");
        var model = _configuration["Ollama:Model"] ?? throw new InvalidOperationException("Ollama:Model nao configurado");

        var response = await _httpClient.PostAsJsonAsync(
            $"{baseUrl}/api/embed",
            new { model, input = text },
            cancellationToken);

        response.EnsureSuccessStatusCode();

        var payload = await response.Content.ReadFromJsonAsync<OllamaEmbedResponse>(cancellationToken: cancellationToken)
            ?? throw new InvalidOperationException("Resposta do Ollama vazia");

        var values = payload.Embeddings.FirstOrDefault()?.Select(x => (float)x).ToArray()
            ?? throw new InvalidOperationException("Embedding nao retornado");

        return new Vector(values);
    }

    private sealed class OllamaEmbedResponse
    {
        public string Model { get; set; } = string.Empty;
        public List<List<double>> Embeddings { get; set; } = [];
    }
}
