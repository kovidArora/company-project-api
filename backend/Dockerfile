
# Stage 1: Build the Spring Boot application
FROM maven:3.9.16-eclipse-temurin-25 AS build

WORKDIR /app

COPY . .

RUN mvn clean package -DskipTests


# Stage 2: Run the application
FROM eclipse-temurin:25-jre

WORKDIR /app

# Copy the compiled Spring Boot JAR
COPY --from=build /app/target/*.jar app.jar

# Copy the prefilled H2 database
COPY --from=build /app/data/id8nxt_dashboard.mv.db /app/data/id8nxt_dashboard.mv.db

# Use the bundled database and disable public H2 console
ENV SPRING_DATASOURCE_URL=jdbc:h2:file:/app/data/id8nxt_dashboard
ENV SPRING_H2_CONSOLE_ENABLED=false

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
