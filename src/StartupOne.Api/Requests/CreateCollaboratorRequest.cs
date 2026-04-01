namespace StartupOne.Api.Requests;

public record CreateCollaboratorRequest(string Name, string? Role, int SectorId);
