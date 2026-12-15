BEGIN;

DO $$
DECLARE
    v_table_oid REGCLASS;
BEGIN
    v_table_oid := to_regclass('public.lich_su_ton_kho');
    IF v_table_oid IS NULL THEN
        RAISE EXCEPTION 'Required table public.lich_su_ton_kho does not exist';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM public.lich_su_ton_kho
        GROUP BY ma_kho, ma_sp, ngay
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Cannot add uq_lstk_kho_sp_ngay: duplicate warehouse/product/date rows exist';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = v_table_oid
          AND conname = 'uq_lstk_kho_sp_ngay'
          AND (
              contype <> 'u'
              OR pg_get_constraintdef(oid) <> 'UNIQUE (ma_kho, ma_sp, ngay)'
          )
    ) THEN
        RAISE EXCEPTION
            'Constraint uq_lstk_kho_sp_ngay exists with a different definition';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = v_table_oid
          AND contype = 'u'
          AND pg_get_constraintdef(oid) = 'UNIQUE (ma_kho, ma_sp, ngay)'
    ) THEN
        ALTER TABLE public.lich_su_ton_kho
        ADD CONSTRAINT uq_lstk_kho_sp_ngay
        UNIQUE (ma_kho, ma_sp, ngay);
    END IF;
END;
$$;

COMMIT;
