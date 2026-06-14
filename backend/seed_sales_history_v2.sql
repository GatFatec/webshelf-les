-- ============================================================
-- Seed v2: histórico de vendas distribuído entre clientes reais
-- Mai/2025 → Jun/2026
-- Executa no PostgreSQL: psql -U postgres -d webshelf_db -f seed_sales_history_v2.sql
-- ============================================================

-- ── 1. Limpa pedidos do seed antigo e do v2 (identificados por segundo = 0 no timestamp) ──
-- Pedidos reais têm frações de segundo (ex: 12:46:53.584); os do seed usam make_timestamp com segundo = 0
DELETE FROM order_item
WHERE order_id IN (
    SELECT id FROM orders
    WHERE EXTRACT(SECOND FROM created_at) = 0
    AND created_at >= '2025-05-01'
    AND created_at < '2026-07-01'
);
DELETE FROM orders
WHERE EXTRACT(SECOND FROM created_at) = 0
AND created_at >= '2025-05-01'
AND created_at < '2026-07-01';

-- ── 2. Novos clientes (inserção idempotente via WHERE NOT EXISTS) ─────────────────

-- Mariana Costa — PLATINUM (maior compradora)
INSERT INTO customer (active, balance, blocked, cpf, created_at, updated_at,
    created_by, updated_by, email, name, password,
    phone_ddd, phone_number, phone_type, rank, unique_code, ranking_discount)
SELECT true, 0.00, false, '11122233396',
       '2025-02-14 10:00:00', '2025-02-14 10:00:00',
       'system', 'system',
       'mariana.costa@gmail.com', 'Mariana Costa',
       '$2a$10$VG7kkV4.jnxGwgj.nHWWWOwQCcMG2Uos4Cs6QrsV6jDySJIxYWaSa',
       '21', '997651234', 'CELULAR', 'PLATINUM', 'CUST0010', 15
WHERE NOT EXISTS (SELECT 1 FROM customer WHERE email = 'mariana.costa@gmail.com');

INSERT INTO address (customer_id, label, street, number, complement, neighborhood, city, state, zip_code)
SELECT c.id, 'Casa', 'Rua das Flores', '423', 'Apto 12', 'Botafogo', 'Rio de Janeiro', 'RJ', '22250040'
FROM customer c WHERE c.email = 'mariana.costa@gmail.com'
AND NOT EXISTS (SELECT 1 FROM address WHERE customer_id = c.id);

-- Fernanda Oliveira — GOLD
INSERT INTO customer (active, balance, blocked, cpf, created_at, updated_at,
    created_by, updated_by, email, name, password,
    phone_ddd, phone_number, phone_type, rank, unique_code, ranking_discount)
SELECT true, 0.00, false, '22233344405',
       '2025-03-05 14:30:00', '2025-03-05 14:30:00',
       'system', 'system',
       'fernanda.oliveira@gmail.com', 'Fernanda Oliveira',
       '$2a$10$VG7kkV4.jnxGwgj.nHWWWOwQCcMG2Uos4Cs6QrsV6jDySJIxYWaSa',
       '11', '991234567', 'CELULAR', 'GOLD', 'CUST0011', 10
WHERE NOT EXISTS (SELECT 1 FROM customer WHERE email = 'fernanda.oliveira@gmail.com');

INSERT INTO address (customer_id, label, street, number, complement, neighborhood, city, state, zip_code)
SELECT c.id, 'Casa', 'Av. Paulista', '2000', 'Apto 45', 'Bela Vista', 'São Paulo', 'SP', '01310100'
FROM customer c WHERE c.email = 'fernanda.oliveira@gmail.com'
AND NOT EXISTS (SELECT 1 FROM address WHERE customer_id = c.id);

-- Carlos Mendes — SILVER
INSERT INTO customer (active, balance, blocked, cpf, created_at, updated_at,
    created_by, updated_by, email, name, password,
    phone_ddd, phone_number, phone_type, rank, unique_code, ranking_discount)
SELECT true, 0.00, false, '33344455508',
       '2025-04-10 09:15:00', '2025-04-10 09:15:00',
       'system', 'system',
       'carlos.mendes@hotmail.com', 'Carlos Mendes',
       '$2a$10$VG7kkV4.jnxGwgj.nHWWWOwQCcMG2Uos4Cs6QrsV6jDySJIxYWaSa',
       '31', '996345210', 'CELULAR', 'SILVER', 'CUST0012', 5
WHERE NOT EXISTS (SELECT 1 FROM customer WHERE email = 'carlos.mendes@hotmail.com');

INSERT INTO address (customer_id, label, street, number, complement, neighborhood, city, state, zip_code)
SELECT c.id, 'Casa', 'Av. Afonso Pena', '1000', NULL, 'Centro', 'Belo Horizonte', 'MG', '30130920'
FROM customer c WHERE c.email = 'carlos.mendes@hotmail.com'
AND NOT EXISTS (SELECT 1 FROM address WHERE customer_id = c.id);

-- Lucas Santos — BRONZE
INSERT INTO customer (active, balance, blocked, cpf, created_at, updated_at,
    created_by, updated_by, email, name, password,
    phone_ddd, phone_number, phone_type, rank, unique_code, ranking_discount)
SELECT true, 0.00, false, '44455566619',
       '2025-05-20 16:45:00', '2025-05-20 16:45:00',
       'system', 'system',
       'lucas.santos@hotmail.com', 'Lucas Santos',
       '$2a$10$VG7kkV4.jnxGwgj.nHWWWOwQCcMG2Uos4Cs6QrsV6jDySJIxYWaSa',
       '51', '994123456', 'CELULAR', 'BRONZE', 'CUST0013', 0
WHERE NOT EXISTS (SELECT 1 FROM customer WHERE email = 'lucas.santos@hotmail.com');

INSERT INTO address (customer_id, label, street, number, complement, neighborhood, city, state, zip_code)
SELECT c.id, 'Casa', 'Rua dos Andradas', '500', NULL, 'Centro', 'Porto Alegre', 'RS', '90020005'
FROM customer c WHERE c.email = 'lucas.santos@hotmail.com'
AND NOT EXISTS (SELECT 1 FROM address WHERE customer_id = c.id);

-- ── 3. Distribui pedidos históricos entre todos os clientes ───────────────────────

DO $$
DECLARE
    -- 15 slots com pesos: Mariana 4x, Fernanda 3x, Carlos 2x, demais 1x cada
    v_emails TEXT[] := ARRAY[
        'mariana.costa@gmail.com',
        'mariana.costa@gmail.com',
        'mariana.costa@gmail.com',
        'mariana.costa@gmail.com',
        'fernanda.oliveira@gmail.com',
        'fernanda.oliveira@gmail.com',
        'fernanda.oliveira@gmail.com',
        'carlos.mendes@hotmail.com',
        'carlos.mendes@hotmail.com',
        'rodrigo@gmail.com',
        'gastaovictor@outlook.com',
        'anamaria@gmail.com',
        'vaini@gmail.com',
        'giovanna@gmail.com',
        'lucas.santos@hotmail.com'
    ];
    v_n        CONSTANT INT := 15;
    v_cust_arr BIGINT[15];
    v_addr_arr BIGINT[15];

    v_i        INT;
    v_slot     INT;
    v_tmp_cid  BIGINT;
    v_tmp_aid  BIGINT;
    v_book_id  BIGINT;
    v_price    NUMERIC(10,2);
    v_subtotal NUMERIC(10,2);
    v_shipping NUMERIC(10,2);
    v_total    NUMERIC(10,2);
    v_oid      BIGINT;
    v_ts       TIMESTAMP;
    v_day      INT;
    v_book_arr BIGINT[];
    v_blen     INT;
    v_bidx     INT;
    rec        RECORD;
BEGIN
    -- Verifica se seed v2 já foi aplicado
    IF EXISTS (
        SELECT 1 FROM orders o
        JOIN customer c ON c.id = o.customer_id
        WHERE c.email = 'mariana.costa@gmail.com'
        LIMIT 1
    ) THEN
        RAISE NOTICE 'Seed v2 já aplicado. Pulando inserção.';
        RETURN;
    END IF;

    -- Carrega IDs de cliente e endereço para cada slot (INTO direto em array[i] não é suportado)
    FOR v_i IN 1..v_n LOOP
        SELECT c.id, a.id
        INTO v_tmp_cid, v_tmp_aid
        FROM customer c
        JOIN address a ON a.customer_id = c.id
        WHERE c.email = v_emails[v_i]
        ORDER BY a.id
        LIMIT 1;

        IF v_tmp_cid IS NULL THEN
            RAISE EXCEPTION 'Cliente não encontrado: %', v_emails[v_i];
        END IF;

        v_cust_arr[v_i] := v_tmp_cid;
        v_addr_arr[v_i] := v_tmp_aid;
    END LOOP;

    -- Itera sobre volumes mensais por categoria
    FOR rec IN (
        SELECT yr, mo, cat, cnt FROM (VALUES
            -- ── Mai/2025 ──────────────────────────────────────────
            (2025,5,'Marvel Comics',8),(2025,5,'DC Comics',9),(2025,5,'Mangá Shonen',15),
            (2025,5,'Seinen',6),(2025,5,'Independente',4),(2025,5,'Mangá Shojo',4),
            (2025,5,'Clássicos',3),(2025,5,'Horror',2),
            -- ── Jun/2025 ──────────────────────────────────────────
            (2025,6,'Marvel Comics',9),(2025,6,'DC Comics',10),(2025,6,'Mangá Shonen',17),
            (2025,6,'Seinen',7),(2025,6,'Independente',4),(2025,6,'Mangá Shojo',4),
            (2025,6,'Clássicos',3),(2025,6,'Horror',2),
            -- ── Jul/2025 ──────────────────────────────────────────
            (2025,7,'Marvel Comics',10),(2025,7,'DC Comics',11),(2025,7,'Mangá Shonen',19),
            (2025,7,'Seinen',7),(2025,7,'Independente',5),(2025,7,'Mangá Shojo',5),
            (2025,7,'Clássicos',3),(2025,7,'Horror',2),
            -- ── Ago/2025 ──────────────────────────────────────────
            (2025,8,'Marvel Comics',11),(2025,8,'DC Comics',12),(2025,8,'Mangá Shonen',22),
            (2025,8,'Seinen',8),(2025,8,'Independente',5),(2025,8,'Mangá Shojo',5),
            (2025,8,'Clássicos',4),(2025,8,'Horror',3),
            -- ── Set/2025 ──────────────────────────────────────────
            (2025,9,'Marvel Comics',10),(2025,9,'DC Comics',11),(2025,9,'Mangá Shonen',18),
            (2025,9,'Seinen',7),(2025,9,'Independente',5),(2025,9,'Mangá Shojo',4),
            (2025,9,'Clássicos',3),(2025,9,'Horror',2),
            -- ── Out/2025 ──────────────────────────────────────────
            (2025,10,'Marvel Comics',12),(2025,10,'DC Comics',14),(2025,10,'Mangá Shonen',20),
            (2025,10,'Seinen',8),(2025,10,'Independente',5),(2025,10,'Mangá Shojo',5),
            (2025,10,'Clássicos',4),(2025,10,'Horror',3),
            -- ── Nov/2025 ──────────────────────────────────────────
            (2025,11,'Marvel Comics',14),(2025,11,'DC Comics',15),(2025,11,'Mangá Shonen',23),
            (2025,11,'Seinen',9),(2025,11,'Independente',6),(2025,11,'Mangá Shojo',6),
            (2025,11,'Clássicos',4),(2025,11,'Horror',3),
            -- ── Dez/2025 (pico) ───────────────────────────────────
            (2025,12,'Marvel Comics',16),(2025,12,'DC Comics',17),(2025,12,'Mangá Shonen',28),
            (2025,12,'Seinen',10),(2025,12,'Independente',7),(2025,12,'Mangá Shojo',6),
            (2025,12,'Clássicos',5),(2025,12,'Horror',3),
            -- ── Jan/2026 ──────────────────────────────────────────
            (2026,1,'Marvel Comics',8),(2026,1,'DC Comics',9),(2026,1,'Mangá Shonen',15),
            (2026,1,'Seinen',6),(2026,1,'Independente',4),(2026,1,'Mangá Shojo',4),
            (2026,1,'Clássicos',3),(2026,1,'Horror',2),
            -- ── Fev/2026 ──────────────────────────────────────────
            (2026,2,'Marvel Comics',9),(2026,2,'DC Comics',10),(2026,2,'Mangá Shonen',17),
            (2026,2,'Seinen',6),(2026,2,'Independente',4),(2026,2,'Mangá Shojo',4),
            (2026,2,'Clássicos',3),(2026,2,'Horror',2),
            -- ── Mar/2026 ──────────────────────────────────────────
            (2026,3,'Marvel Comics',10),(2026,3,'DC Comics',11),(2026,3,'Mangá Shonen',19),
            (2026,3,'Seinen',7),(2026,3,'Independente',5),(2026,3,'Mangá Shojo',4),
            (2026,3,'Clássicos',3),(2026,3,'Horror',2),
            -- ── Abr/2026 ──────────────────────────────────────────
            (2026,4,'Marvel Comics',11),(2026,4,'DC Comics',12),(2026,4,'Mangá Shonen',21),
            (2026,4,'Seinen',8),(2026,4,'Independente',5),(2026,4,'Mangá Shojo',5),
            (2026,4,'Clássicos',4),(2026,4,'Horror',2),
            -- ── Mai/2026 ──────────────────────────────────────────
            (2026,5,'Marvel Comics',13),(2026,5,'DC Comics',14),(2026,5,'Mangá Shonen',24),
            (2026,5,'Seinen',9),(2026,5,'Independente',6),(2026,5,'Mangá Shojo',5),
            (2026,5,'Clássicos',4),(2026,5,'Horror',3),
            -- ── Jun/2026 ──────────────────────────────────────────
            (2026,6,'Marvel Comics',10),(2026,6,'DC Comics',11),(2026,6,'Mangá Shonen',18),
            (2026,6,'Seinen',7),(2026,6,'Independente',5),(2026,6,'Mangá Shojo',4),
            (2026,6,'Clássicos',3),(2026,6,'Horror',2)
        ) AS t(yr, mo, cat, cnt)
        ORDER BY yr, mo, cat
    ) LOOP
        SELECT ARRAY_AGG(id ORDER BY id) INTO v_book_arr
        FROM book WHERE category = rec.cat;

        IF v_book_arr IS NULL THEN
            RAISE NOTICE 'Nenhum livro na categoria: %', rec.cat;
            CONTINUE;
        END IF;
        v_blen := array_length(v_book_arr, 1);

        FOR v_bidx IN 1..rec.cnt LOOP
            -- Cicla com offset por (ano×mês×categoria) para não concentrar em Mariana
            v_slot    := ((v_bidx - 1 + (rec.yr * 31 + rec.mo * 7 + ASCII(LEFT(rec.cat, 1)))) % v_n) + 1;
            v_book_id := v_book_arr[((v_bidx - 1) % v_blen) + 1];

            SELECT price INTO v_price FROM book WHERE id = v_book_id;
            v_subtotal := v_price;
            v_shipping := CASE WHEN v_subtotal >= 100.00 THEN 0.00 ELSE 12.90 END;
            v_total    := v_subtotal + v_shipping;

            v_day := 1 + ((v_bidx * 7 + ASCII(LEFT(rec.cat, 1)) * 3) % 28);
            v_ts  := make_timestamp(
                rec.yr, rec.mo, v_day,
                8 + (v_bidx % 10),
                (v_bidx * 13) % 60,
                0
            );

            INSERT INTO orders (
                customer_id, subtotal, discount_amount, shipping_cost, total,
                status, delivery_address_id, payment_method, card_brand,
                first_card_amount, created_at, updated_at, delivered_at
            ) VALUES (
                v_cust_arr[v_slot], v_subtotal, 0, v_shipping, v_total,
                'ENTREGUE', v_addr_arr[v_slot], 'CREDIT_CARD', 'VISA',
                v_total, v_ts, v_ts, v_ts + INTERVAL '5 days'
            ) RETURNING id INTO v_oid;

            INSERT INTO order_item (order_id, book_id, product_title, quantity, price)
            SELECT v_oid, id, title, 1, price FROM book WHERE id = v_book_id;
        END LOOP;
    END LOOP;

    RAISE NOTICE 'Seed v2 concluído! Pedidos distribuídos entre % clientes.', v_n;
END;
$$;
