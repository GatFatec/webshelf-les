-- ============================================================
-- Seed: histórico de vendas por categoria (Mai/2025 → Jun/2026)
-- Executa no PostgreSQL: psql -U postgres -d webshelf_db -f seed_sales_history.sql
-- Seguro para re-executar: verifica existência antes de inserir.
-- ============================================================

DO $$
DECLARE
    v_cust   BIGINT;
    v_addr   BIGINT;
    v_book_id BIGINT;
    v_price  NUMERIC(10,2);
    v_subtotal NUMERIC(10,2);
    v_shipping NUMERIC(10,2);
    v_total  NUMERIC(10,2);
    v_oid    BIGINT;
    v_ts     TIMESTAMP;
    v_day    INT;
    v_book_arr BIGINT[];
    v_blen   INT;
    v_bidx   INT;
    rec      RECORD;
BEGIN
    -- Busca cliente de teste e seu endereço
    SELECT id INTO v_cust FROM customer WHERE email = 'teste@gmail.com';
    IF v_cust IS NULL THEN
        RAISE EXCEPTION 'Cliente teste@gmail.com não encontrado. Inicie a aplicação primeiro para criar o seed base.';
    END IF;
    SELECT id INTO v_addr FROM address WHERE customer_id = v_cust LIMIT 1;
    IF v_addr IS NULL THEN
        RAISE EXCEPTION 'Endereço do cliente de teste não encontrado.';
    END IF;

    -- Evita duplicar o seed (verifica pedidos históricos anteriores a 2026)
    IF EXISTS(
        SELECT 1 FROM orders
        WHERE customer_id = v_cust AND created_at < '2026-01-01'
    ) THEN
        RAISE NOTICE 'Seed já aplicado. Pulando inserção.';
        RETURN;
    END IF;

    -- Itera sobre a tabela de volumes mensais por categoria
    FOR rec IN (
        SELECT yr, mo, cat, cnt FROM (VALUES
            -- (ano, mês, categoria, qtd_pedidos)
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
        -- Busca livros da categoria
        SELECT ARRAY_AGG(id ORDER BY id) INTO v_book_arr
        FROM book WHERE category = rec.cat;

        IF v_book_arr IS NULL THEN
            RAISE NOTICE 'Nenhum livro na categoria: %', rec.cat;
            CONTINUE;
        END IF;
        v_blen := array_length(v_book_arr, 1);

        -- Cria rec.cnt pedidos para este mês/categoria
        FOR v_bidx IN 1..rec.cnt LOOP
            v_book_id := v_book_arr[((v_bidx - 1) % v_blen) + 1];
            SELECT price INTO v_price FROM book WHERE id = v_book_id;

            v_subtotal := v_price;
            v_shipping := CASE WHEN v_subtotal >= 100.00 THEN 0.00 ELSE 12.90 END;
            v_total    := v_subtotal + v_shipping;

            -- Distribui os pedidos ao longo do mês (dias 1-28)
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
                v_cust, v_subtotal, 0, v_shipping, v_total,
                'ENTREGUE', v_addr, 'CREDIT_CARD', 'VISA',
                v_total, v_ts, v_ts, v_ts + INTERVAL '5 days'
            ) RETURNING id INTO v_oid;

            INSERT INTO order_item (order_id, book_id, product_title, quantity, price)
            SELECT v_oid, id, title, 1, price FROM book WHERE id = v_book_id;
        END LOOP;
    END LOOP;

    RAISE NOTICE 'Seed concluído com sucesso! Pedidos históricos inseridos para Mai/2025 → Jun/2026.';
END;
$$;
