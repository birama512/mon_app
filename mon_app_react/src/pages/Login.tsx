import {useState, useEffect} from "react";
import {useNavigate} from "react-router-dom";
import axios from "axios";
import '../styles/Login.css';
function Login(){
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [erreur, setErreur] = useState("");
    const [souvenir, setSouvenir] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        const savedEmail = localStorage.getItem("savedEmail");
        const savedSouvenir = localStorage.getItem("souvenir") === "true";
        if (savedEmail) {
            setEmail(savedEmail);
        }
        setSouvenir(savedSouvenir);
    }, []);


    const soumission = async (e: React.SyntheticEvent) => {
        e.preventDefault();
        setLoading(true);
        setErreur("");
        try {
            const reponse=await axios.post("http://localhost:8000/api/login",{email:email,password:password});
            const token=reponse.data.token;
            if (souvenir) {
                localStorage.setItem("token",token);
                localStorage.setItem("savedEmail", email);
                localStorage.setItem("souvenir", "true");
            } else {
                sessionStorage.setItem("token",token);
                localStorage.removeItem("savedEmail");
                localStorage.setItem("souvenir", "false");
            }
            navigate("/dashboard");
        } catch (error:any) {
            setErreur("Email ou mot de passe incorrecte");
        }finally{
            setLoading(false)
        }
    }
    return (
        <div className="login-page">
            <div className="login-brand">Ma Messagerie</div>
            <div className="login-texte">
                <h3>Connectez-vous simplement</h3>
                <p>Grâce à Ma Messagerie, discutez entre collégues en toute sécurité</p>
            </div>
            <form className="login-form" onSubmit={soumission} noValidate>
                <div className="login-card">
                    <h2>Connexion</h2>
                    {erreur && (
                        <div className="form-error" role="alert" aria-live="assertive">
                            {erreur}
                        </div>
                    )}
                    <div className="form-row">
                        <label htmlFor="email">Email</label>
                        <input id="email" type="email" placeholder="votre@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email"/>
                    </div>
                    <div className="form-row">
                        <label htmlFor="password">Mot de passe</label>
                        <div className="password-field">
                            <input id="password" type={showPassword ? "text" : "password"} placeholder="Entrez votre mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password"/>
                            <button type="button" className="toggle-password" onClick={() => setShowPassword((prev) => !prev)} aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}>{showPassword ? "Masquer" : "Voir"}</button>
                        </div>
                    </div>
                    <div className="form-row form-extra">
                        <label>
                            <input type="checkbox" checked={souvenir} onChange={(e) => setSouvenir(e.target.checked)}/>
                            Se souvenir de moi
                        </label>
                        <a href="/motdepasseoublie">Mot de passe oublié ?</a>
                    </div>
                    <button className="submit-button" type="submit" disabled={loading || !email || !password}> {loading ? "Connexion..." : "Se connecter"}</button>
                    <div className="login-footer">
                        <span>Pas de compte ?</span>
                        <a href="/inscription">Créer un compte</a>
                    </div>
                </div>
            </form>
        </div>
    );
}
export default Login;