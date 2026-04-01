namespace StartupOne.Api.Requests;

public record CreateCheckInRequest(int CollaboratorId, string Question, string Answer);
