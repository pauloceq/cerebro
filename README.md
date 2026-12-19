# Segundo cérebro

App pessoal de notas do Paulo (estilo Obsidian com o melhor do Notion). Publicado em https://pauloceq.github.io/cerebro/

- Dados no Supabase (tabela `sc_registros`, ver `schema.sql`), com o mesmo login do Rumo.
- `sc-supabase.js` liga o app ao Supabase e expõe `SC.le`, `SC.todos`, `SC.grava` e `SC.junta` para o Claude/Duet.
