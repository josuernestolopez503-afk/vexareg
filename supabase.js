 const SUPABASE_URL = "https://fttyrcxsfbtrjacfdajc.supabase.co";
const SUPABASE_KEY = "sb_publishable_OI9tKs01hX5NUea5BNYz-Q_nxlea_Co";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
async function probarConexion() {
    const { data, error } = await supabaseClient
        .from("contenidos")
        .select("id")
        .limit(1);

    if (error) {
        console.error("Error:", error.message);
    } else {
        console.log("VEXAREG conectado correctamente");
    }
}

probarConexion();