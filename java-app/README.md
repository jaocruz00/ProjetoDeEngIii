# Versão Java do projeto (migração TypeScript -> Java)

Esta pasta contém uma cópia funcional do projeto reescrita em **Java (Spring Boot)**, com frontend em **HTML + Tailwind CSS**.

## O que foi migrado

- Login por papel (Superior / Coordenador) com mesmas senhas de teste (`admin123` e `coord123`)
- Gestão de coordenadores (cadastro, listagem e exclusão)
- Cadastro/listagem de formulários
- Relatórios com resumo dos dados
- Tela de migração de dados

## Como executar

```bash
cd java-app
mvn spring-boot:run
```

Acesse: `http://localhost:8080`
