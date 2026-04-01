using Microsoft.EntityFrameworkCore;
using Pgvector.EntityFrameworkCore;
using StartupOne.Api.Data;
using StartupOne.Api.Entities;
using StartupOne.Api.Requests;
using StartupOne.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHttpClient();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("Default"),
        o => o.UseVector()));

builder.Services.AddScoped<EmbeddingService>();
builder.Services.AddScoped<RiskAnalysisService>();
builder.Services.AddScoped<Nr1Service>();
builder.Services.AddScoped<XaiService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy
            .WithOrigins("http://localhost:3000", "http://localhost:3001")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("AllowFrontend");

app.UseSwagger();
app.UseSwaggerUI();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

app.MapGet("/", () => Results.Ok(new
{
    name = "Startup One MVP - MindShield",
    purpose = "MVP com banco vetorial, NR-1 e XAI simplificada",
    swagger = "/swagger"
}));

app.MapPost("/api/sectors", async (AppDbContext db, CreateSectorRequest request, CancellationToken ct) =>
{
    var sector = new Sector { Name = request.Name };
    db.Sectors.Add(sector);
    await db.SaveChangesAsync(ct);
    return Results.Created($"/api/sectors/{sector.Id}", sector);
});

app.MapGet("/api/sectors", async (AppDbContext db, CancellationToken ct) =>
{
    var sectors = await db.Sectors.OrderBy(x => x.Name).ToListAsync(ct);
    return Results.Ok(sectors);
});

app.MapPost("/api/collaborators", async (AppDbContext db, CreateCollaboratorRequest request, CancellationToken ct) =>
{
    var sectorExists = await db.Sectors.AnyAsync(x => x.Id == request.SectorId, ct);
    if (!sectorExists) return Results.BadRequest(new { message = "SectorId inválido." });

    var collaborator = new Collaborator
    {
        Name = request.Name,
        Role = request.Role,
        SectorId = request.SectorId
    };

    db.Collaborators.Add(collaborator);
    await db.SaveChangesAsync(ct);
    return Results.Created($"/api/collaborators/{collaborator.Id}", collaborator);
});

app.MapGet("/api/collaborators", async (AppDbContext db, CancellationToken ct) =>
{
    var collaborators = await db.Collaborators
        .Include(x => x.Sector)
        .OrderBy(x => x.Name)
        .Select(x => new { x.Id, x.Name, x.Role, x.SectorId, Sector = x.Sector.Name })
        .ToListAsync(ct);

    return Results.Ok(collaborators);
});

app.MapPost("/api/checkins", async (
    AppDbContext db,
    EmbeddingService embeddingService,
    RiskAnalysisService riskAnalysisService,
    XaiService xaiService,
    CreateCheckInRequest request,
    CancellationToken ct) =>
{
    var collaborator = await db.Collaborators.FirstOrDefaultAsync(x => x.Id == request.CollaboratorId, ct);
    if (collaborator is null) return Results.BadRequest(new { message = "CollaboratorId inválido." });

    var embedding = await embeddingService.GenerateAsync(request.Answer, ct);
    var analysis = riskAnalysisService.Analyze(request.Answer);

    var checkIn = new CheckIn
    {
        CollaboratorId = request.CollaboratorId,
        Question = request.Question,
        Answer = request.Answer,
        RiskScore = analysis.RiskScore,
        RiskLevel = analysis.RiskLevel,
        DominantRiskFactor = analysis.DominantRiskFactor,
        Embedding = embedding,
        CreatedAt = DateTime.UtcNow
    };

    db.CheckIns.Add(checkIn);
    await db.SaveChangesAsync(ct);

    var explanation = await xaiService.ExplainAsync(checkIn, analysis, ct);

    return Results.Created($"/api/checkins/{checkIn.Id}", new
    {
        checkIn.Id,
        checkIn.CollaboratorId,
        checkIn.Question,
        checkIn.Answer,
        checkIn.RiskScore,
        checkIn.RiskLevel,
        checkIn.DominantRiskFactor,
        checkIn.CreatedAt,
        xai = explanation
    });
});

app.MapGet("/api/checkins/collaborators/{collaboratorId:int}", async (AppDbContext db, int collaboratorId, CancellationToken ct) =>
{
    var data = await db.CheckIns
        .Where(x => x.CollaboratorId == collaboratorId)
        .OrderByDescending(x => x.CreatedAt)
        .Select(x => new
        {
            x.Id,
            x.Question,
            x.Answer,
            x.RiskScore,
            x.RiskLevel,
            x.DominantRiskFactor,
            x.CreatedAt
        })
        .ToListAsync(ct);

    return Results.Ok(data);
});

app.MapGet("/api/checkins/similar", async (
    string text,
    AppDbContext db,
    EmbeddingService embeddingService,
    CancellationToken ct) =>
{
    if (string.IsNullOrWhiteSpace(text))
        return Results.BadRequest(new { message = "Informe o texto na query string: ?text=..." });

    var embedding = await embeddingService.GenerateAsync(text, ct);

    var results = await db.CheckIns
        .OrderBy(x => x.Embedding.CosineDistance(embedding))
        .Take(5)
        .Select(x => new
        {
            x.Id,
            x.CollaboratorId,
            x.Question,
            x.Answer,
            x.RiskScore,
            x.RiskLevel,
            x.DominantRiskFactor,
            x.CreatedAt
        })
        .ToListAsync(ct);

    return Results.Ok(results);
});

app.MapGet("/api/analytics/collaborators/{collaboratorId:int}", async (AppDbContext db, int collaboratorId, CancellationToken ct) =>
{
    var collaborator = await db.Collaborators
        .Include(c => c.Sector)
        .Include(c => c.CheckIns)
        .FirstOrDefaultAsync(c => c.Id == collaboratorId, ct);

    if (collaborator is null) return Results.NotFound();

    var total = collaborator.CheckIns.Count;
    var avgRisk = total == 0 ? 0 : collaborator.CheckIns.Average(x => x.RiskScore);
    var topSignals = collaborator.CheckIns
        .GroupBy(x => x.DominantRiskFactor)
        .OrderByDescending(g => g.Count())
        .Select(g => new { RiskFactor = g.Key, Count = g.Count() })
        .Take(3)
        .ToList();

    return Results.Ok(new
    {
        collaborator.Id,
        collaborator.Name,
        collaborator.Role,
        Sector = collaborator.Sector.Name,
        TotalCheckIns = total,
        AvgRiskScore = Math.Round(avgRisk, 2),
        LastCheckInAt = collaborator.CheckIns.OrderByDescending(x => x.CreatedAt).Select(x => x.CreatedAt).FirstOrDefault(),
        TopSignals = topSignals
    });
});

app.MapGet("/api/analytics/sectors/{sectorId:int}", async (AppDbContext db, int sectorId, CancellationToken ct) =>
{
    var sector = await db.Sectors.FirstOrDefaultAsync(x => x.Id == sectorId, ct);
    if (sector is null) return Results.NotFound();

    var result = await db.Collaborators
        .Where(c => c.SectorId == sectorId)
        .SelectMany(c => c.CheckIns)
        .GroupBy(_ => 1)
        .Select(g => new
        {
            TotalCheckIns = g.Count(),
            AvgRiskScore = g.Average(x => x.RiskScore),
            HighRiskCount = g.Count(x => x.RiskScore >= 0.5m),
            CriticalCount = g.Count(x => x.RiskScore >= 0.75m)
        })
        .FirstOrDefaultAsync(ct);

    return Results.Ok(new
    {
        SectorId = sector.Id,
        SectorName = sector.Name,
        TotalCollaborators = await db.Collaborators.CountAsync(c => c.SectorId == sectorId, ct),
        TotalCheckIns = result?.TotalCheckIns ?? 0,
        AvgRiskScore = result is null ? 0 : Math.Round(result.AvgRiskScore, 2),
        HighRiskCount = result?.HighRiskCount ?? 0,
        CriticalCount = result?.CriticalCount ?? 0
    });
});

app.MapGet("/api/nr1/sectors/{sectorId:int}/dashboard", async (Nr1Service nr1Service, int sectorId, CancellationToken ct) =>
{
    var dashboard = await nr1Service.BuildSectorDashboardAsync(sectorId, ct);
    return dashboard is null ? Results.NotFound() : Results.Ok(dashboard);
});

app.MapGet("/api/nr1/sectors/{sectorId:int}/inventory", async (Nr1Service nr1Service, int sectorId, CancellationToken ct) =>
{
    var inventory = await nr1Service.BuildInventoryAsync(sectorId, ct);
    return inventory is null ? Results.NotFound() : Results.Ok(inventory);
});

app.MapPost("/api/nr1/sectors/{sectorId:int}/action-plan", async (Nr1Service nr1Service, int sectorId, CancellationToken ct) =>
{
    var actionPlan = await nr1Service.BuildActionPlanAsync(sectorId, ct);
    return actionPlan is null ? Results.NotFound() : Results.Ok(actionPlan);
});

app.MapGet("/api/nr1/sectors/{sectorId:int}/evidences", async (
    AppDbContext db,
    int sectorId,
    string? riskFactor,
    CancellationToken ct) =>
{
    var query = db.CheckIns
        .Include(x => x.Collaborator)
        .Where(x => x.Collaborator.SectorId == sectorId);

    if (!string.IsNullOrWhiteSpace(riskFactor))
    {
        query = query.Where(x => x.DominantRiskFactor == riskFactor);
    }

    var evidences = await query
        .OrderByDescending(x => x.CreatedAt)
        .Take(20)
        .Select(x => new
        {
            x.Id,
            Collaborator = x.Collaborator.Name,
            x.Answer,
            x.RiskLevel,
            x.DominantRiskFactor,
            x.CreatedAt
        })
        .ToListAsync(ct);

    return Results.Ok(evidences);
});

app.Run();
