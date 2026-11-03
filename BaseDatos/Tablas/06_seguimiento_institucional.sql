drop table if exists
	encuestas_empleabilidad, historial_laboral
cascade;

create table historial_laboral (
	id_empleo serial primary key,
	id_egresado int not null,
	id_empresa int,
	nombre_empresa_externa varchar(120),
	id_postulacion int,
	puesto varchar(100) not null,
	fecha_inicio date not null,
	fecha_fin date,
	es_actual boolean not null default false,
	origen varchar(10) not null,
	constraint check_origen_empleo check (origen in ('bolsa', 'externo')),
	constraint check_fechas_empleo check (fecha_fin >= fecha_inicio),
	constraint check_empleo_actual check (es_actual = false or fecha_fin is null),
	constraint check_empresa_empleo check (id_empresa is not null or nombre_empresa_externa is not null),

	constraint fk_historial_laboral_egresado
		foreign key (id_egresado)
		references egresados(id_egresado)
		on delete cascade,

	constraint fk_historial_laboral_empresa
		foreign key (id_empresa)
		references empresas(id_empresa)
		on delete set null,

	constraint fk_historial_laboral_postulacion
		foreign key (id_postulacion)
		references postulaciones(id_postulacion)
	);

create table encuestas_empleabilidad (
	id_encuesta serial primary key,
	id_egresado int not null,
	id_empleo int,
	anio smallint not null,
	tiene_empleo boolean not null,
	sueldo_mensual decimal(10,2),
	moneda char(3) not null default 'MXN',
	meses_primer_empleo smallint,
	fecha_respuesta timestamp not null default current_timestamp,
	constraint uq_egresado_anio_encuesta unique (id_egresado, anio),
	constraint check_sueldo_encuesta check (sueldo_mensual > 0),

	constraint fk_encuestas_egresado
		foreign key (id_egresado)
		references egresados(id_egresado)
		on delete cascade,

	constraint fk_encuestas_empleo
		foreign key (id_empleo)
		references historial_laboral(id_empleo)
	);
