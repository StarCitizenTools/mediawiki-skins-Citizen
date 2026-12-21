// @vitest-environment jsdom
const mw = require( '../mocks/mw.js' );

const { createContentEnhancements } = require( '../../../resources/skins.citizen.scripts/contentEnhancements.js' );

/**
 * Run the enhancement on a page as seen on a given date.
 * @param {string} regDate Local registration time
 * @param {string} systemDate Local current time
 * @return {Element|null} The cake, if it was added
 */
function runWithDates( regDate, systemDate ) {
	document.body.innerHTML = `<time class="citizen-user-regdate" datetime="${ new Date( regDate ).toISOString() }"></time>`;
	vi.setSystemTime( new Date( systemDate ) );
	createContentEnhancements( { document, mw } ).init();
	return document.querySelector( '.citizen-user-regdate-anniversary' );
}

describe( 'user registration anniversary', () => {
	beforeEach( () => {
		vi.useFakeTimers();
		document.body.innerHTML = '';
	} );

	afterEach( () => {
		vi.useRealTimers();
	} );

	it( 'should add the cake on the anniversary of the registration date', () => {
		const cake = runWithDates( '2020-05-15T12:00:00', '2021-05-15T12:00:00' );
		expect( cake ).not.toBeNull();
	} );

	it( 'should not add the cake on the registration day', () => {
		const cake = runWithDates( '2020-05-15T12:00:00', '2020-05-15T12:00:00' );
		expect( cake ).toBeNull();
	} );

	it( 'should not add the cake on any other day', () => {
		const cake = runWithDates( '2020-05-15T12:00:00', '2021-06-10T12:00:00' );
		expect( cake ).toBeNull();
	} );

	it( 'should add the cake on March 1 in a common year for a February 29 registration', () => {
		const cake = runWithDates( '2020-02-29T12:00:00', '2021-03-01T12:00:00' );
		expect( cake ).not.toBeNull();
	} );

	it( 'should not add the cake on February 28 for a February 29 registration', () => {
		const cake = runWithDates( '2020-02-29T12:00:00', '2021-02-28T12:00:00' );
		expect( cake ).toBeNull();
	} );

	it( 'should add the cake on February 29 in a leap year for a February 29 registration', () => {
		const cake = runWithDates( '2020-02-29T12:00:00', '2024-02-29T12:00:00' );
		expect( cake ).not.toBeNull();
	} );

	it( 'should not add the cake on March 1 in a leap year for a February 29 registration', () => {
		const cake = runWithDates( '2020-02-29T12:00:00', '2024-03-01T12:00:00' );
		expect( cake ).toBeNull();
	} );
} );
