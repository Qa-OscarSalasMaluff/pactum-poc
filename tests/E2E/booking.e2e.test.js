
const { spec } = require('pactum');
const { StatusCodes } = require('http-status-codes');
const { restfulUrl } = require('../../config/urls');

describe('E2E - Booking Lifecycle', () => {

    test('E2E-T001 - Crear, consultar, actualizar y eliminar una reserva', async () => {

        // DATOS DE LA RESERVA
        const bookingData = {
            firstname: 'Oscar',
            lastname: 'QA Automation',
            totalprice: 1500,
            depositpaid: true,
            bookingdates: {
                checkin: '2027-01-10',
                checkout: '2027-01-15'
            },
            additionalneeds: 'Breakfast'
        };

        const updatedBookingData = {
            firstname: 'Oscar',
            lastname: 'QA Engineer',
            totalprice: 2000,
            depositpaid: true,
            bookingdates: {
                checkin: '2027-01-10',
                checkout: '2027-01-15'
            },
            additionalneeds: 'Breakfast and dinner'
        };

        // 1. AUTENTICACIÓN
        console.log('Paso 1: Autenticación');
        const authResponse = await spec()
            .post(`${restfulUrl}/auth`)
            .withBody({
                username: 'admin',
                password: 'password123'
            })
            .expectStatus(StatusCodes.OK)
            .expectJsonLike({
                token: /^[a-zA-Z0-9]+$/
            });

        const token = authResponse.body.token;

        // 2. CREAR RESERVA
        console.log('Paso 2: Crear reserva');

        const createResponse = await spec()
            .post(`${restfulUrl}/booking`)
            .withHeaders({
                'Accept': '*/*',
                'Content-Type': 'application/json'
            })
            .withBody(bookingData)
            .expectStatus(StatusCodes.OK)
            .expectJsonLike({
                booking: bookingData
            });

        const bookingId = createResponse.body.bookingid;

        expect(bookingId).toBeDefined();

        // 3. CONSULTAR RESERVA
        console.log('Paso 3: Consultar reserva');

        await spec()
            .get(`${restfulUrl}/booking/${bookingId}`)
            .withHeaders({
                'Accept': '*/*'
            })
            .expectStatus(StatusCodes.OK)
            .expectJsonLike(bookingData);

        // 4. ACTUALIZAR RESERVA
        console.log('Paso 4: Actualizar reserva');
        await spec()
            .put(`${restfulUrl}/booking/${bookingId}`)
            .withHeaders({
                Cookie: `token=${token}`
            })
            .withHeaders({
                Accept: 'application/json'
            })
            .withBody(updatedBookingData)
            .expectStatus(StatusCodes.OK)
            .expectJsonLike(updatedBookingData);

        // 5. VERIFICAR ACTUALIZACIÓN
        console.log('Paso 5: Verificar actualización');

        await spec()
            .get(`${restfulUrl}/booking/${bookingId}`)
            .withHeaders({
                'Accept': '*/*'
            })
            .expectStatus(StatusCodes.OK)
            .expectJsonLike(updatedBookingData);

        // 6. ELIMINAR RESERVA
        console.log('Paso 6: Eliminar reserva');
        await spec()
            .delete(`${restfulUrl}/booking/${bookingId}`)
            .withHeaders({
                Cookie: `token=${token}`
            })
            .expectStatus(StatusCodes.CREATED);

        // 7. VERIFICAR ELIMINACIÓN
        console.log('Paso 7: Verificar eliminación');

        await spec()
            .get(`${restfulUrl}/booking/${bookingId}`)
            .withHeaders({
                'Accept': '*/*'
            })
            .expectStatus(StatusCodes.NOT_FOUND);
    });

});
