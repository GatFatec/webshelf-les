-- ============================================================================
-- WEBSHELF - Migração de Banco de Dados
-- Data: 2026-04-07
-- Descrição: Adicionar coluna 'complement' à tabela 'address'
-- ============================================================================

-- Verificar se a coluna já existe antes de adicionar
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'address' AND column_name = 'complement'
    ) THEN
        ALTER TABLE address ADD COLUMN complement VARCHAR(255);
        RAISE NOTICE 'Coluna complement adicionada à tabela address';
    ELSE
        RAISE NOTICE 'Coluna complement já existe na tabela address';
    END IF;
END $$;

-- Verificar estrutura final da tabela address
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'address'
ORDER BY ordinal_position;

-- Verificar estrutura da tabela card
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'card'
ORDER BY ordinal_position;
