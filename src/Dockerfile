# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ERP.sln .
COPY ERP.API/*.csproj ERP.API/
COPY ERP.Application/*.csproj ERP.Application/
COPY ERP.Domain/*.csproj ERP.Domain/
COPY ERP.Infrastructure/*.csproj ERP.Infrastructure/
COPY ERP.Persistence/*.csproj ERP.Persistence/
COPY ERP.Shared/*.csproj ERP.Shared/

RUN dotnet restore ERP.API/ERP.API.csproj

COPY . .
RUN dotnet publish ERP.API/ERP.API.csproj -c Release -o /app/publish --no-restore

# Stage 2: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/publish .

EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1

ENTRYPOINT ["dotnet", "ERP.API.dll"]
